import { registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  BellOutline,
  CreditCardOutline,
  DashboardOutline,
  DollarCircleOutline,
  DownOutline,
  FallOutline,
  InboxOutline,
  LineChartOutline,
  MenuFoldOutline,
  MenuUnfoldOutline,
  RiseOutline,
  SearchOutline,
  ShoppingCartOutline,
  TeamOutline,
} from '@ant-design/icons-angular/icons';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { en_US, provideNzI18n } from 'ng-zorro-antd/i18n';

import { routes } from './app.routes';

registerLocaleData(en);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideNzI18n(en_US),
    provideNzIcons([
      BellOutline,
      CreditCardOutline,
      DashboardOutline,
      DollarCircleOutline,
      DownOutline,
      FallOutline,
      InboxOutline,
      LineChartOutline,
      MenuFoldOutline,
      MenuUnfoldOutline,
      RiseOutline,
      SearchOutline,
      ShoppingCartOutline,
      TeamOutline,
    ]),
  ],
};
