function identity(stuff) {
  return stuff;
}

export default function createSentryMiddleware() {
  const {
    analytics
  } = window.Lidarr;

  if (!analytics) {
    return;
  }

  let reporter = null;

  // The error reporting SDK is only needed once something goes wrong, so it is
  // loaded on demand instead of riding in the boot bundles. Actions dispatched
  // before it arrives simply pass through without a breadcrumb.
  import(/* webpackChunkName: "sentry" */ './initializeSentry').then(
    ({ default: initializeSentry }) => {
      reporter = initializeSentry();
    }
  );

  return (store) => (next) => (action) => {
    try {
      if (reporter) {
        // Adds a breadcrumb for reporting later (if necessary).
        reporter.addBreadcrumb({
          category: 'redux',
          message: action.type
        });
      }

      return next(action);
    } catch (err) {
      console.error(`[sentry] Reporting error to Sentry: ${err}`);

      if (reporter) {
        // Send the report including breadcrumbs.
        reporter.captureException(err, {
          extra: {
            action: identity(action),
            state: identity(store.getState())
          }
        });
      }
    }
  };
}
