import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (request, next) => {
  const startTime = Date.now();
  console.log('===============Incoming Request Start========================');
  console.log('Request URL:', request.url);
  console.log('Request Method:', request.method);
  console.log('=================Incoming Request End==========================');
  return next(request).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) {
          const elapsedTime = Date.now() - startTime;
          console.log('==========Response Received Start=====================');
          console.log('Response URL:', event.url);
          console.log('Response Status:', event.status);
          console.log('Elapsed Time (ms):', elapsedTime + ' ms');
          console.log('===========Response Received End=======================');
        }
      },
      error: (error) => {
        const elapsedTime = Date.now() - startTime;
        console.error('==========Response Error Start=====================');
        console.error('Error URL:', error.url);
        console.error('Error Status:', error.status);
        console.error('Elapsed Time (ms):', elapsedTime + ' ms');
        console.error('===========Response Error End=======================');
      },
    }),
  );
};
