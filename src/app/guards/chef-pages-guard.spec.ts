import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { chefPagesGuard } from './chef-pages-guard';

describe('chefPagesGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => chefPagesGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
