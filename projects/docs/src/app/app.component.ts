import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import {
  faBell,
  faCheck,
  faCircleInfo,
  faGear,
  faHeart,
  faMagnifyingGlass,
  faPlus,
  faSpinner,
  faStar,
  faTrash,
  faTriangleExclamation,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import { BadgeComponent, BadgeVariant } from '@cdk/core';
import { NgDocNavbarComponent, NgDocRootComponent, NgDocSidebarComponent } from '@ng-doc/app';
import { CDK_DOCS_VERSION, CdkDocsVersionInfo } from './cdk-version';
import { ThemeStateService } from './theme-state.service';

@Component({
  selector: 'docs-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet, BadgeComponent, NgDocRootComponent, NgDocNavbarComponent, NgDocSidebarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  public readonly themeState: ThemeStateService = inject(ThemeStateService);
  public readonly cdkVersion: CdkDocsVersionInfo = CDK_DOCS_VERSION;
  public readonly versionBadgeVariant: BadgeVariant = this.cdkVersion.isDev ? 'warning' : 'info';
  private readonly iconLibrary: FaIconLibrary = inject(FaIconLibrary);

  public constructor() {
    this.iconLibrary.addIcons(
      faBell,
      faCheck,
      faCircleInfo,
      faGear,
      faHeart,
      faMagnifyingGlass,
      faPlus,
      faSpinner,
      faStar,
      faTrash,
      faTriangleExclamation,
      faUser,
    );
  }
}
