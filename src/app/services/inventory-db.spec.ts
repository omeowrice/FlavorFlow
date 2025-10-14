import { TestBed } from '@angular/core/testing';

import { InventoryDb } from './inventory-db';

describe('InventoryDb', () => {
  let service: InventoryDb;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InventoryDb);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
