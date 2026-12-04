import { Injectable, inject } from '@angular/core';
import { CollectionLoadParameters, EntityCollectionData, FilterProperty } from '@imx-modules/imx-qbm-dbts';
import { SqlWizardApiService } from 'qbm';
import { QerApiService } from 'qer';

/**
 * The qbm data view components need a SqlWizardApiService for their advanced filters.
 * The Portal gets one from QerModule; this app provides its own, using the same Portal API calls.
 */
@Injectable()
export class CccSqlWizardService extends SqlWizardApiService {
  private readonly api = inject(QerApiService);

  public async getFilterProperties(table: string): Promise<FilterProperty[]> {
    return (await this.api.client.portal_sqlwizard_tables_columns_get(table)).Properties || [];
  }

  public async getCandidates(parentTable: string, options?: CollectionLoadParameters): Promise<EntityCollectionData> {
    return this.api.v2Client.portal_sqlwizard_candidates_get(parentTable, options);
  }
}
