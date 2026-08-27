using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Net.Http.Headers;

namespace Lidarr.Http.Frontend
{
    /// <summary>
    /// Serves a static file, preferring a precompressed sibling (file.br / file.gz)
    /// when the client accepts that encoding. The siblings are produced at build
    /// time at maximum compression quality, which the per-request response
    /// compression middleware cannot afford; responses that already carry a
    /// Content-Encoding are skipped by that middleware, so nothing is compressed twice.
    /// </summary>
    public class PrecompressedFileResult : ActionResult
    {
        private readonly string _filePath;
        private readonly string _contentType;

        public PrecompressedFileResult(string filePath, string contentType)
        {
            _filePath = filePath;
            _contentType = contentType;
        }

        public override async Task ExecuteResultAsync(ActionContext context)
        {
            var response = context.HttpContext.Response;
            var acceptedEncodings = context.HttpContext.Request.Headers.AcceptEncoding.ToString()
                .Split(',')
                .Select(e => e.Split(';')[0].Trim().ToLowerInvariant())
                .ToHashSet();

            var filePath = _filePath;
            string contentEncoding = null;

            if (acceptedEncodings.Contains("br") && File.Exists(_filePath + ".br"))
            {
                filePath = _filePath + ".br";
                contentEncoding = "br";
            }
            else if (acceptedEncodings.Contains("gzip") && File.Exists(_filePath + ".gz"))
            {
                filePath = _filePath + ".gz";
                contentEncoding = "gzip";
            }

            if (contentEncoding != null)
            {
                response.Headers.ContentEncoding = contentEncoding;
                response.Headers[HeaderNames.Vary] = "Accept-Encoding";
            }

            var result = new FileStreamResult(File.OpenRead(filePath), _contentType);

            await result.ExecuteResultAsync(context);
        }
    }
}
