import { Component, OnInit, inject } from '@angular/core';
import { PortalPersonReports } from '@imx-modules/imx-api-qer';
import { CollectionLoadParameters, DisplayColumns } from '@imx-modules/imx-qbm-dbts';
import { DataViewSource } from 'qbm';
import { QerApiService } from 'qer';

import { EuiSidesheetService } from '@elemental-ui/core';
import { firstValueFrom } from 'rxjs';
import { calculateSidesheetWidth } from 'qbm'; // add to the existing qbm import
import { TeamMemberSidesheetComponent } from '../team-member-sidesheet/team-member-sidesheet.component';

@Component({
  selector: 'imx-team-list',
  standalone: false,
  templateUrl: './team-list.component.html',
  styleUrl: './team-list.component.scss',
  providers: [DataViewSource], // one data source per list, not shared app-wide
})
export class TeamListComponent implements OnInit {
  public readonly dataSource: DataViewSource<PortalPersonReports> = inject(DataViewSource);
  private readonly qerApi = inject(QerApiService);

  private readonly sidesheet = inject(EuiSidesheetService);

  public async ngOnInit(): Promise<void> {
    const api = this.qerApi.typedClient.PortalPersonReports;
    const schema = api.GetSchema();

    // The data model tells the data source which columns the server can sort and filter on
    const dataModel = await this.qerApi.client.portal_person_reports_datamodel_get(undefined);

    this.dataSource.init({
      // Called by the data source whenever page, search or sort changes
      execute: (params: CollectionLoadParameters, signal: AbortSignal) => api.Get({ ...params, OnlyDirect: true }, { signal }),
      schema,
      dataModel,
      columnsToDisplay: [
        schema.Columns[DisplayColumns.DISPLAY_PROPERTYNAME],
        schema.Columns.DefaultEmailAddress,
        schema.Columns.IsInActive,
        schema.Columns.IsExternal,
      ],
      // Called when the user clicks a row
      highlightEntity: (person: PortalPersonReports) => this.openDetails(person),
    });
  }

  private async openDetails(person: PortalPersonReports): Promise<void> {
    const sidesheetRef = this.sidesheet.open(TeamMemberSidesheetComponent, {
      title: 'Edit identity',
      subTitle: person.GetEntity().GetDisplay(),
      icon: 'contactinfo',
      padding: '0px',
      width: calculateSidesheetWidth(),
      testId: 'ccc-team-member-sidesheet',
      data: { uid: person.GetEntity().GetKeys()[0] },
    });

    const saved = await firstValueFrom(sidesheetRef.afterClosed());
    if (saved) {
      // Reload the current page so the list shows the saved values
      await this.dataSource.updateState();
    }
  }
}
