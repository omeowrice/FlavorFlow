import { TestBed } from '@angular/core/testing';

import { RecipeDb } from './recipe-db';

describe('RecipeDb', () => {
  let service: RecipeDb;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecipeDb);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
