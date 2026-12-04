/*
 * ONE IDENTITY LLC. PROPRIETARY INFORMATION
 *
 * This software is confidential.  One Identity, LLC. or one of its affiliates or
 * subsidiaries, has supplied this software to you under terms of a
 * license agreement, nondisclosure agreement or both.
 *
 * You may not copy, disclose, or use this software except in accordance with
 * those terms.
 *
 *
 * Copyright 2025 One Identity LLC.
 * ALL RIGHTS RESERVED.
 *
 * ONE IDENTITY LLC. MAKES NO REPRESENTATIONS OR
 * WARRANTIES ABOUT THE SUITABILITY OF THE SOFTWARE,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED
 * TO THE IMPLIED WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE, OR
 * NON-INFRINGEMENT.  ONE IDENTITY LLC. SHALL NOT BE
 * LIABLE FOR ANY DAMAGES SUFFERED BY LICENSEE
 * AS A RESULT OF USING, MODIFYING OR DISTRIBUTING
 * THIS SOFTWARE OR ITS DERIVATIVES.
 *
 */

import { Component, OnDestroy, OnInit } from '@angular/core';
import { EventType, Event, NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthenticationService, ISessionState, SplashService } from 'qbm';

// new import
import { EuiTopNavigationItem, EuiTopNavigationItemType } from '@elemental-ui/core';

@Component({
  selector: 'imx-root',
  styleUrls: ['./app.component.scss'],
  templateUrl: './app.component.html',
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  public isLoggedIn = false;
  public hideUserMessage = false;
  public showPageContent = true;

  // new field, next to showPageContent
  public menuItems: EuiTopNavigationItem[] = [];

  private readonly subscriptions: Subscription[] = [];

  private routerStatus: EventType | undefined;

  constructor(
    private readonly authentication: AuthenticationService,
    private readonly router: Router,
    private readonly splash: SplashService,
  ) {
    this.subscriptions.push(
      this.authentication.onSessionResponse.subscribe(async (sessionState: ISessionState) => {
        if (sessionState.hasErrorState) {
          // Needs to close here when there is an error on sessionState
          this.splash.close();
        } else {
          /*
          if (sessionState.IsLoggedOut) {
            this.showPageContent = false;
          }
          */

          if (sessionState.IsLoggedOut && this.routerStatus !== EventType.NavigationEnd) {
            this.showPageContent = false;
          }
        }

        this.isLoggedIn = sessionState.IsLoggedIn ?? false;
        // in the onSessionResponse subscription, right after this.isLoggedIn = ...
        this.menuItems = this.isLoggedIn ? this.buildMenu() : [];

        if (this.isLoggedIn) {
          // Close the splash screen that opened in app service initialisation
          // Needs to close here when session is already logged in.
          this.splash.close();
        }
      }),
    );

    this.setupRouter();
  }

  // new method, above setupRouter()
  private buildMenu(): EuiTopNavigationItem[] {
    return [
      { type: EuiTopNavigationItemType.RouterLink, text: 'Home', url: 'start' },
      { type: EuiTopNavigationItemType.RouterLink, text: 'My team', url: 'team' },
    ];
  }

  public async ngOnInit(): Promise<void> {
    // Fetch the session state from the server; this will either
    // - go to the login page if the user is not logged in
    // - or go to the start page if the user is already logged in
    this.authentication.update();
  }

  public ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  private setupRouter(): void {
    this.router.events.subscribe((event: Event) => {
      if (event instanceof NavigationStart) {
        this.routerStatus = event.type;
        this.hideUserMessage = true;
      }

      if (event instanceof NavigationCancel) {
        this.hideUserMessage = false;
      }

      if (event instanceof NavigationEnd) {
        this.routerStatus = event.type;
        this.hideUserMessage = false;
        this.showPageContent = true;
      }

      if (event instanceof NavigationError) {
        this.hideUserMessage = false;
      }
    });
  }
}
