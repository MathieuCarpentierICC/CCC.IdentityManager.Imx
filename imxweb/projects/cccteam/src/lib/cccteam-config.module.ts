import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ClassloggerService } from 'qbm';
import { TilesModule } from 'qer';
import { CccteamInitService } from './cccteam-init.service';
import { MyTeamTileComponent } from './my-team-tile/my-team-tile.component';
import { MyTeamPageComponent } from './my-team-page/my-team-page.component';

@NgModule({
  declarations: [MyTeamTileComponent, MyTeamPageComponent],
  imports: [CommonModule, MatButtonModule, MatProgressBarModule, TilesModule],
})
export class CccteamConfigModule {
  constructor(initService: CccteamInitService, logger: ClassloggerService) {
    logger.info(this, '🔥 CCCTEAM loaded');
    initService.onInit();
    logger.info(this, '▶️ CCCTEAM initialized');
  }
}
