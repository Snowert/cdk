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
import { CdkDocsVersionInfo } from './cdk-version';
import { DocsVersionService } from './docs-version.service';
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
  public readonly docsVersion: DocsVersionService = inject(DocsVersionService);
  public readonly cdkVersion: CdkDocsVersionInfo = this.docsVersion.current;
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
