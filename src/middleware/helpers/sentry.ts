import * as Sentry from "@sentry/node"

export function sentryException(request: any, message: any, status: number, exception: any) {
    Sentry.withScope(scope => {
        scope.setExtra("path", request.url)
        scope.setExtra("headers", request.headers)
        scope.setExtra("params", request.query)
        scope.setExtra("request_body", request.body)
        scope.setExtra("message", message)
        scope.setExtra("status_code", status)
        Sentry.captureException(exception)
    });
}