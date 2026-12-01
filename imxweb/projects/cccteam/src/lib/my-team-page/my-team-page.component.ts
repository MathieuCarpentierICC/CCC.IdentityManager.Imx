import { Component, inject, OnInit } from '@angular/core';
import { MyTeamService } from '../my-team.service';

@Component({
  selector: 'ccc-my-team-page',
  standalone: false,
  templateUrl: './my-team-page.component.html',
  styleUrl: './my-team-page.component.scss',
})
export class MyTeamPageComponent implements OnInit {
  public readonly team = inject(MyTeamService);

  public ngOnInit(): void {
    // Uses the cache if the tile already loaded the data
    this.team.load();
  }

  public onRefresh(): void {
    this.team.refresh();
  }
}
