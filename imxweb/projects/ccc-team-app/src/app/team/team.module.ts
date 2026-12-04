import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { EuiCoreModule } from '@elemental-ui/core';
import { CdrModule, DataViewModule } from 'qbm';

import { TeamListComponent } from './team-list/team-list.component';
import { TeamRoutingModule } from './team-routing.module';

@NgModule({
  declarations: [TeamListComponent],
  imports: [CommonModule, TeamRoutingModule, EuiCoreModule, MatButtonModule, MatProgressBarModule, DataViewModule, CdrModule],
})
export class TeamModule {}
