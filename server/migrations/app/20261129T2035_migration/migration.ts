#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/79260c27e16554c6ebe4bf9dba68d2aa1572383ca5eabed857fea5af7e2fb8d2/contract';
import startContract from '../../snapshots/79260c27e16554c6ebe4bf9dba68d2aa1572383ca5eabed857fea5af7e2fb8d2/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/9764abfe2aff07d90fed5668f30c35786dbe0efde17bdff388aa9d5caa2e2819/contract';
import endContract from '../../snapshots/9764abfe2aff07d90fed5668f30c35786dbe0efde17bdff388aa9d5caa2e2819/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, collMod } from '@prisma/orm-mongo/target/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      collMod(
        'resumes',
        {
          validator: {
            $jsonSchema: {
              additionalProperties: false,
              bsonType: 'object',
              properties: {
                _id: { bsonType: 'objectId' },
                content: {
                  bsonType: ['object', 'array', 'string', 'double', 'int', 'long', 'bool', 'null'],
                },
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
          label: 'Update validator on resumes (changed: content)',
          operationClass: 'widening',
          checkDocuments: true,
        },
      ),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
