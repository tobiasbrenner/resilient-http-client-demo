import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ScenarioCard } from './scenario-card';
import { SCENARIOS } from './scenarios';

@Component({
  selector: 'app-scenarios-page',
  imports: [TranslatePipe, ScenarioCard],
  templateUrl: './scenarios-page.html',
})
export class ScenariosPage {
  protected readonly scenarios = SCENARIOS;
}
