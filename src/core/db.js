import * as Sqlite from 'expo-sqlite';
let db;
(async function init() {
  db = await Sqlite.openDatabaseAsync('db.db');
  db.withTransactionSync(() => {});
})();
export default db;
