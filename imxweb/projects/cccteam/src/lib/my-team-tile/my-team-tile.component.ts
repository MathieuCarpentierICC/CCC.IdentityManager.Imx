import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { QerPermissionsService } from 'qer';
import { MyTeamService } from '../my-team.service';

@Component({
  selector: 'ccc-my-team-tile',
  standalone: false,
  templateUrl: './my-team-tile.component.html',
})
export class MyTeamTileComponent implements OnInit {
  // public so the template can read the service's signals
  public readonly team = inject(MyTeamService);
  public readonly isManager = signal(false);

  private readonly permissions = inject(QerPermissionsService);
  private readonly router = inject(Router);

  public async ngOnInit(): Promise<void> {
    this.isManager.set(await this.permissions.isPersonManager());
    if (this.isManager()) {
      await this.team.load();
    }
  }

  public openTeamPage(): void {
    this.router.navigate(['ccc', 'my-team']);
  }
}
