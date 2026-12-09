import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error instanceof HttpErrorResponse) {
        switch (error.status) {
          case 400:
            console.error('Bad Request:', error.message);
            break;
          case 401:
            console.error('Unauthorized:', error.message);
            break;
          case 403:
            console.error('Forbidden:', error.message);
            break;
          case 404:
            console.error('Not Found:', error.message);
            break;
          case 500:
          case 501:
          case 502:
          case 503:
            console.error('Internal Server Error:', error.message);
            break;
          default:
            console.error('An unexpected error occurred:', error.status + ' - ' + error.message);
        }
      } else {
        console.error('An unexpected error occurred:', error);
      }
      return throwError(() => error);
    }),
  );
};
