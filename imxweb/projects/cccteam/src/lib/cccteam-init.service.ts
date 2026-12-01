import { inject, Injectable } from '@angular/core';
import { Route, Router } from '@angular/router';
import { ProjectConfig } from '@imx-modules/imx-api-qbm';
import { ExtService, MenuService, RouteGuardService } from 'qbm';
import { MyTeamPageComponent } from './my-team-page/my-team-page.component';
import { MyTeamTileComponent } from './my-team-tile/my-team-tile.component';

/** Stateless setup service: tells the portal about our tile, route and menu entry. */
@Injectable({
  providedIn: 'root',
})
export class CccteamInitService {
  private readonly router = inject(Router);
  private readonly extService = inject(ExtService);
  private readonly menuService = inject(MenuService);

  public onInit(): void {
    this.addRoutes([
      {
        path: 'ccc/my-team',
        component: MyTeamPageComponent,
        canActivate: [RouteGuardService],
      },
    ]);

    this.extService.register('Dashboard-SmallTiles', { instance: MyTeamTileComponent });

    this.setupMenu();
  }

  private addRoutes(routes: Route[]): void {
    const config = this.router.config;
    // unshift = add at the start, before the portal's catch-all '**' route
    routes.forEach((route) => config.unshift(route));
    this.router.resetConfig(config);
  }

  private setupMenu(): void {
    this.menuService.addMenuFactories((preProps: string[], features: string[], projectConfig?: ProjectConfig, groups?: string[]) => {
      if (!features.includes('Portal_UI_PersonManager')) {
        return undefined;
      }
      return {
        id: 'ROOT_Responsibilities',
        title: '#LDS#Responsibilities',
        sorting: '30',
        items: [
          {
            id: 'CCC_My_Team',
            navigationCommands: { commands: ['ccc', 'my-team'] },
            title: 'My team',
            sorting: '30-90',
          },
        ],
      };
    });
  }
}
