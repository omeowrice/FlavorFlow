import { LowStockPipe } from './low-stock-pipe';

describe('LowStockPipe', () => {
  it('create an instance', () => {
    const pipe = new LowStockPipe();
    expect(pipe).toBeTruthy();
  });
});
