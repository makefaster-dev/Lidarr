using System;
using System.IO;
using System.Security.Cryptography;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.Net.Http.Headers;

namespace Lidarr.Http.Middleware
{
    /// <summary>
    /// Adds a validator to API GET responses so clients can revalidate instead of
    /// re-downloading. The response body is buffered, hashed into a weak ETag and,
    /// when the client presents a matching If-None-Match, replaced by a bodiless
    /// 304. API responses stay uncacheable-by-default in every other respect:
    /// Cache-Control switches from no-store to no-cache, so a client must still
    /// ask the server before reusing anything.
    /// </summary>
    public class EtagMiddleware
    {
        private readonly RequestDelegate _next;

        public EtagMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            if (!HttpMethods.IsGet(context.Request.Method) ||
                !context.Request.Path.StartsWithSegments("/api", StringComparison.OrdinalIgnoreCase))
            {
                await _next(context);
                return;
            }

            var originalBody = context.Response.Body;
            using var buffer = new MemoryStream();
            context.Response.Body = buffer;

            try
            {
                await _next(context);

                context.Response.Body = originalBody;

                if (ShouldTagResponse(context, buffer))
                {
                    var etag = ComputeEtag(buffer);

                    context.Response.Headers.ETag = etag;

                    // no-store would keep the client from storing the response at
                    // all, making the validator useless. no-cache still forces a
                    // round trip before every reuse.
                    context.Response.Headers.Remove("Pragma");
                    context.Response.Headers.Remove("Expires");
                    context.Response.Headers.CacheControl = "private, no-cache";

                    if (MatchesIfNoneMatch(context.Request, etag))
                    {
                        context.Response.StatusCode = StatusCodes.Status304NotModified;
                        context.Response.ContentLength = null;
                        return;
                    }
                }

                if (buffer.Length > 0)
                {
                    buffer.Position = 0;
                    await buffer.CopyToAsync(originalBody);
                }
            }
            finally
            {
                context.Response.Body = originalBody;
            }
        }

        private static bool ShouldTagResponse(HttpContext context, MemoryStream buffer)
        {
            if (context.Response.StatusCode != StatusCodes.Status200OK || buffer.Length == 0)
            {
                return false;
            }

            if (context.Response.Headers.ContainsKey(HeaderNames.ETag))
            {
                return false;
            }

            // Responses that are already cacheable (covers or other long-lived
            // content) are served with max-age and never revalidated anyway.
            var cacheControl = context.Response.Headers.CacheControl.ToString();

            return cacheControl.Contains("no-store", StringComparison.OrdinalIgnoreCase);
        }

        private static string ComputeEtag(MemoryStream buffer)
        {
            buffer.Position = 0;

            var hash = SHA256.HashData(buffer);

            return $"W/\"{Convert.ToHexString(hash, 0, 16).ToLowerInvariant()}\"";
        }

        private static bool MatchesIfNoneMatch(HttpRequest request, string etag)
        {
            if (!EntityTagHeaderValue.TryParseStrictList(request.Headers.IfNoneMatch, out var clientTags))
            {
                return false;
            }

            var serverTag = EntityTagHeaderValue.Parse(etag);

            foreach (var clientTag in clientTags)
            {
                if (clientTag.Compare(serverTag, useStrongComparison: false))
                {
                    return true;
                }
            }

            return false;
        }
    }
}
