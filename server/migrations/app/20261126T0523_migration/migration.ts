#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/8c82a7082e11f25da6f77325026f267fbe0bc4c9c55559b7b82d452533dfcb9d/contract';
import endContract from '../../snapshots/8c82a7082e11f25da6f77325026f267fbe0bc4c9c55559b7b82d452533dfcb9d/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a54d34d81005b6a1c0fbf0b40d1b349f7497e2f9b9f8f144bf392979a891c1c8/contract';
import startContract from '../../snapshots/a54d34d81005b6a1c0fbf0b40d1b349f7497e2f9b9f8f144bf392979a891c1c8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, createCollection } from '@prisma/orm-mongo/target/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      createCollection('resumes', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              content: { bsonType: 'string' },
              userId: { bsonType: 'objectId' },
            },
            required: ['_id', 'content', 'userId'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
