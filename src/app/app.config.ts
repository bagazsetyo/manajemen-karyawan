import { registerLocaleData } from '@angular/common';
import localeId from '@angular/common/locales/id';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideNzNativeDateAdapter } from 'ng-zorro-antd/core/time';
import { id_ID, NZ_I18N } from 'ng-zorro-antd/i18n';
import { routes } from './app.routes';

registerLocaleData(localeId);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideNzNativeDateAdapter({ locale: 'id-ID' }),
    { provide: LOCALE_ID, useValue: 'id' },
    { provide: NZ_I18N, useValue: id_ID },
  ],
};
