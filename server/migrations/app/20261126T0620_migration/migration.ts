#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/79260c27e16554c6ebe4bf9dba68d2aa1572383ca5eabed857fea5af7e2fb8d2/contract';
import endContract from '../../snapshots/79260c27e16554c6ebe4bf9dba68d2aa1572383ca5eabed857fea5af7e2fb8d2/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/8c82a7082e11f25da6f77325026f267fbe0bc4c9c55559b7b82d452533dfcb9d/contract';
import startContract from '../../snapshots/8c82a7082e11f25da6f77325026f267fbe0bc4c9c55559b7b82d452533dfcb9d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, collMod, createIndex } from '@prisma/orm-mongo/target/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      createIndex('resumes', [{ direction: 1, field: 'userId' }], { name: 'userId_1' }),
      collMod(
        'resumes',
        {
          validator: {
            $jsonSchema: {
              additionalProperties: false,
              bsonType: 'object',
              properties: {
                _id: { bsonType: 'objectId' },
                content: { bsonType: 'string' },
                createdAt: { bsonType: 'date' },
                updatedAt: { bsonType: 'date' },
                userId: { bsonType: 'objectId' },
              },
              required: ['_id', 'content', 'createdAt', 'updatedAt', 'userId'],
            },
          },
          validationLevel: 'strict',
          validationAction: 'error',
        },
        {
          id: 'validator.resumes.update',
          label: 'Update validator on resumes (added: createdAt, updatedAt)',
          operationClass: 'widening',
          checkDocuments: true,
        },
      ),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
