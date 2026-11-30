#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/69ba9bf0d699fc6e8fe38263503d8fc3fcd6d2c73925491827291604ec60c7d1/contract';
import endContract from '../../snapshots/69ba9bf0d699fc6e8fe38263503d8fc3fcd6d2c73925491827291604ec60c7d1/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9764abfe2aff07d90fed5668f30c35786dbe0efde17bdff388aa9d5caa2e2819/contract';
import startContract from '../../snapshots/9764abfe2aff07d90fed5668f30c35786dbe0efde17bdff388aa9d5caa2e2819/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  collMod,
  createCollection,
  createIndex,
  fillField,
} from '@prisma/orm-mongo/target/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      createCollection('sessions', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              createdAt: { bsonType: 'date' },
              expiresAt: { bsonType: 'date' },
              refreshTokenHash: { bsonType: 'string' },
              updatedAt: { bsonType: 'date' },
              userId: { bsonType: 'objectId' },
            },
            required: ['_id', 'createdAt', 'expiresAt', 'refreshTokenHash', 'updatedAt', 'userId'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      fillField({ collection: 'users', field: 'password', value: { $literal: '' } }),
      createIndex('sessions', [{ direction: 1, field: 'refreshTokenHash' }], {
        name: 'refreshTokenHash_1',
        unique: true,
      }),
      createIndex('sessions', [{ direction: 1, field: 'userId' }], { name: 'userId_1' }),
      collMod(
        'users',
        {
          validator: {
            $jsonSchema: {
              additionalProperties: false,
              bsonType: 'object',
              properties: {
                _id: { bsonType: 'objectId' },
                email: { bsonType: 'string' },
                name: { bsonType: ['null', 'string'] },
                password: { bsonType: 'string' },
              },
              required: ['_id', 'email', 'password'],
            },
          },
          validationLevel: 'strict',
          validationAction: 'error',
        },
        {
          id: 'validator.users.update',
          label: 'Update validator on users (added: password)',
          operationClass: 'widening',
          checkDocuments: true,
        },
      ),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
