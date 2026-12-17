const DB_NAME = 'vector-forge-vault'
const DB_VERSION = 1
export const STORE_NAMES = ['documents', 'nodes', 'assets', 'revisions', 'vaultState']

export function openVault() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error('IndexedDB is unavailable in this browser.'))
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('documents')) db.createObjectStore('documents', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('nodes')) {
        const s = db.createObjectStore('nodes', { keyPath: 'id' })
        s.createIndex('documentId', 'documentId')
        s.createIndex('documentParent', ['documentId', 'parentId'])
        s.createIndex('documentKind', ['documentId', 'kind'])
      }
      if (!db.objectStoreNames.contains('assets')) {
        const s = db.createObjectStore('assets', { keyPath: 'id' })
        s.createIndex('documentKind', ['documentId', 'kind'])
        s.createIndex('sha256', 'sha256')
      }
      if (!db.objectStoreNames.contains('revisions')) {
        const s = db.createObjectStore('revisions', { keyPath: 'id' })
        s.createIndex('documentKind', ['documentId', 'kind'])
      }
      if (!db.objectStoreNames.contains('vaultState')) {
        const s = db.createObjectStore('vaultState', { keyPath: 'id' })
        s.createIndex('kind', 'kind')
        s.createIndex('nextAttemptAt', 'nextAttemptAt')
      }
      for (const name of [...db.objectStoreNames]) if (!STORE_NAMES.includes(name)) db.deleteObjectStore(name)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open local vault.'))
  })
}

export async function saveScene(document, nodes) {
  const db = await openVault()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['documents', 'nodes', 'revisions'], 'readwrite')
    tx.objectStore('documents').put(document)
    const store = tx.objectStore('nodes')
    const index = store.index('documentId')
    const req = index.openCursor(IDBKeyRange.only(document.id))
    req.onsuccess = () => {
      const cursor = req.result
      if (cursor) { cursor.delete(); cursor.continue() }
      else for (const node of nodes) store.put({ ...node, documentId: document.id })
    }
    tx.objectStore('revisions').put({ id: crypto.randomUUID(), documentId: document.id, kind: 'op', createdAt: Date.now(), operation: 'save' })
    tx.oncomplete = () => { db.close(); resolve() }
    tx.onerror = () => { db.close(); reject(tx.error || new Error('Vault write failed.')) }
    tx.onabort = tx.onerror
  })
}

export async function loadMostRecent() {
  const db = await openVault()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['documents', 'nodes'], 'readonly')
    const req = tx.objectStore('documents').getAll()
    req.onsuccess = () => {
      const document = req.result.sort((a, b) => b.updatedAt - a.updatedAt)[0]
      if (!document) { db.close(); resolve(null); return }
      const nodesReq = tx.objectStore('nodes').index('documentId').getAll(document.id)
      nodesReq.onsuccess = () => { db.close(); resolve({ document, nodes: nodesReq.result }) }
    }
    tx.onerror = () => { db.close(); reject(tx.error) }
  })
}

export async function inspectVault() {
  const db = await openVault()
  const names = [...db.objectStoreNames]
  const tx = db.transaction(['documents', 'nodes', 'assets'], 'readonly')
  const counts = await Promise.all(['documents', 'nodes', 'assets'].map(name => new Promise((resolve, reject) => {
    const r = tx.objectStore(name).count(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error)
  })))
  db.close()
  return { stores: names, documents: counts[0], nodes: counts[1], assets: counts[2] }
}
