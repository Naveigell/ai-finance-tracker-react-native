import {open} from "@op-engineering/op-sqlite";

const DATABASE_NAME = 'finance_tracker.db';

export const db = open({
    name: DATABASE_NAME,
});