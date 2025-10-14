import { TestBed } from '@angular/core/testing';

import { UserDb } from './user-db';

describe('UserDb', () => {
  let service: UserDb;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserDb);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
