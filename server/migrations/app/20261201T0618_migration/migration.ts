#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/69ba9bf0d699fc6e8fe38263503d8fc3fcd6d2c73925491827291604ec60c7d1/contract';
import startContract from '../../snapshots/69ba9bf0d699fc6e8fe38263503d8fc3fcd6d2c73925491827291604ec60c7d1/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/822e76f3cd42158a24a0ea8fa639813154a5625bb435f6ff61326dc156696de7/contract';
import endContract from '../../snapshots/822e76f3cd42158a24a0ea8fa639813154a5625bb435f6ff61326dc156696de7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, createIndex } from '@prisma/orm-mongo/target/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      createIndex('sessions', [{ direction: 1, field: 'expiresAt' }], {
        name: 'expiresAt_1',
        expireAfterSeconds: 0,
      }),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
