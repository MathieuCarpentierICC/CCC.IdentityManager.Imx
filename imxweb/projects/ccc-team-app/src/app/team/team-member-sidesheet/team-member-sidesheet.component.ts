import { Component, OnInit, inject, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { EUI_SIDESHEET_DATA, EuiSidesheetRef } from '@elemental-ui/core';
import { PortalPersonReports } from '@imx-modules/imx-api-qer';
import { CdrFactoryService, ClassloggerService, ColumnDependentReference, SnackBarService } from 'qbm';
import { ProjectConfigurationService, QerApiService } from 'qer';

/** What the team list passes to this side sheet. */
export interface TeamMemberSidesheetData {
  uid: string;
}

@Component({
  selector: 'imx-team-member-sidesheet',
  standalone: false,
  templateUrl: './team-member-sidesheet.component.html',
  styleUrl: './team-member-sidesheet.component.scss',
})
export class TeamMemberSidesheetComponent implements OnInit {
  private readonly data: TeamMemberSidesheetData = inject(EUI_SIDESHEET_DATA);
  private readonly sidesheetRef = inject(EuiSidesheetRef);
  private readonly qerApi = inject(QerApiService);
  private readonly projectConfig = inject(ProjectConfigurationService);
  private readonly cdrFactory = inject(CdrFactoryService);
  private readonly snackbar = inject(SnackBarService);
  private readonly logger = inject(ClassloggerService);

  /** Each imx-cdr-editor adds its form control here. */
  public readonly form = new FormGroup({});
  public readonly cdrList = signal<ColumnDependentReference[]>([]);
  public readonly loading = signal(true);
  public readonly saving = signal(false);

  private person: PortalPersonReports | undefined;

  public async ngOnInit(): Promise<void> {
    try {
      // The "interactive" endpoint returns an entity that can be changed and saved
      const [result, config] = await Promise.all([
        this.qerApi.typedClient.PortalPersonReportsInteractive.Get_byid(this.data.uid),
        this.projectConfig.getConfig(),
      ]);
      this.person = result.Data[0];

      // The same column list the Portal shows under "Personal data"
      const columns = config.PersonConfig?.VI_Employee_MasterData_Attributes ?? [];

      // read-only fields
      const readOnlyColumns = ['CentralAccount', 'PersonnelNumber'];
      this.cdrList.set(this.cdrFactory.buildCdrFromColumnListAdvanced(this.person.GetEntity(), columns, readOnlyColumns));

      /*
      this.cdrList.set(this.cdrFactory.buildCdrFromColumnList(this.person.GetEntity(), columns));
      */
      this.logger.debug(this, `Built ${this.cdrList().length} editor(s) for ${columns.length} configured column(s)`);
    } finally {
      this.loading.set(false);
    }
  }

  public async save(): Promise<void> {
    if (!this.person || this.form.invalid) {
      return;
    }
    this.saving.set(true);
    try {
      // The editors already wrote the new values into the entity; Commit sends them to the API Server
      await this.person.GetEntity().Commit(true);
      this.form.markAsPristine();
      this.snackbar.open({ key: '#LDS#The changes have been successfully saved.' });
      this.sidesheetRef.close(true);
    } finally {
      this.saving.set(false);
    }
  }
}
