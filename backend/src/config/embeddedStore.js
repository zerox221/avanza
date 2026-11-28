/**
 * Avanza Progress Platform - Embedded JSON Storage Engine
 * Provides persistent, atomic document storage with MongoDB-compatible query patterns
 * used when an external MongoDB daemon is not running locally.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_FILE = path.join(__dirname, '../../data/avanza-db.json');

// In-memory state
const store = {
  users: [],
  trackers: [],
  photos: [],
};

// Load existing data from file if present
function loadStore() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(data);
      store.users = parsed.users || [];
      store.trackers = parsed.trackers || [];
      store.photos = parsed.photos || [];
    }
  } catch (err) {
    console.error('Error loading embedded database file:', err.message);
  }
}

// Persist data to disk
function saveStore() {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving embedded database file:', err.message);
  }
}

// Initialize on module load
loadStore();

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

class EmbeddedCollection {
  constructor(name) {
    this.name = name;
  }

  get items() {
    return store[this.name] || [];
  }

  set items(arr) {
    store[this.name] = arr;
  }

  _matchesQuery(item, query = {}) {
    for (const [key, val] of Object.entries(query)) {
      if (val && typeof val === 'object' && val.$ne !== undefined) {
        if (item[key] === val.$ne) return false;
      } else if (val && typeof val === 'object' && val.$in !== undefined) {
        if (!Array.isArray(val.$in) || !val.$in.includes(item[key])) return false;
      } else {
        const itemVal = item[key] ? item[key].toString() : item[key];
        const compareVal = val ? val.toString() : val;
        if (itemVal !== compareVal) return false;
      }
    }
    return true;
  }

  async find(query = {}) {
    const matched = this.items.filter((item) => this._matchesQuery(item, query));
    // Return clone array with helper chain like sort, select
    const result = JSON.parse(JSON.stringify(matched));
    const originalSort = Array.prototype.sort;
    result.sort = function (sortObj) {
      if (typeof sortObj === 'function') {
        return originalSort.call(this, sortObj);
      }
      if (!sortObj) return this;
      const key = Object.keys(sortObj)[0];
      const order = sortObj[key] >= 0 ? 1 : -1;
      return originalSort.call(this, (a, b) => {
        if (a[key] < b[key]) return -1 * order;
        if (a[key] > b[key]) return 1 * order;
        return 0;
      });
    };
    result.select = function () {
      return this;
    };
    return result;
  }

  async findOne(query = {}) {
    const item = this.items.find((it) => this._matchesQuery(it, query));
    return item ? JSON.parse(JSON.stringify(item)) : null;
  }

  async findById(id) {
    const item = this.items.find((it) => it._id === id || it._id?.toString() === id?.toString());
    return item ? JSON.parse(JSON.stringify(item)) : null;
  }

  async create(doc) {
    // Unique constraints check
    if (this.name === 'users' && doc.email) {
      const existing = this.items.find((u) => u.email.toLowerCase() === doc.email.toLowerCase());
      if (existing) {
        const err = new Error('E11000 duplicate key error: email already registered');
        err.code = 11000;
        throw err;
      }
    }

    if (this.name === 'photos') {
      const existing = this.items.find(
        (p) => p.trackerId.toString() === doc.trackerId.toString() && p.captureDateStr === doc.captureDateStr
      );
      if (existing) {
        const err = new Error('E11000 duplicate key error: photo already captured for today');
        err.code = 11000;
        throw err;
      }
    }

    const newDoc = {
      _id: doc._id || generateId(),
      ...doc,
      createdAt: doc.createdAt || new Date().toISOString(),
      updatedAt: doc.updatedAt || new Date().toISOString(),
    };

    this.items.push(newDoc);
    saveStore();
    return JSON.parse(JSON.stringify(newDoc));
  }

  async findByIdAndUpdate(id, update, options = { new: true }) {
    const index = this.items.findIndex(
      (it) => it._id === id || it._id?.toString() === id?.toString()
    );
    if (index === -1) return null;

    const current = this.items[index];
    const updatePayload = update.$set ? { ...update.$set } : { ...update };
    delete updatePayload._id; // Never overwrite _id

    const updated = {
      ...current,
      ...updatePayload,
      updatedAt: new Date().toISOString(),
    };

    this.items[index] = updated;
    saveStore();
    return JSON.parse(JSON.stringify(updated));
  }

  async findByIdAndDelete(id) {
    const index = this.items.findIndex(
      (it) => it._id === id || it._id?.toString() === id?.toString()
    );
    if (index === -1) return null;
    const removed = this.items.splice(index, 1)[0];
    saveStore();
    return JSON.parse(JSON.stringify(removed));
  }

  async deleteMany(query = {}) {
    const initialLen = this.items.length;
    this.items = this.items.filter((item) => !this._matchesQuery(item, query));
    saveStore();
    return { deletedCount: initialLen - this.items.length };
  }

  async countDocuments(query = {}) {
    return this.items.filter((item) => this._matchesQuery(item, query)).length;
  }

  async distinct(field, query = {}) {
    const matched = this.items.filter((item) => this._matchesQuery(item, query));
    const values = matched.map((m) => m[field]).filter((v) => v !== undefined);
    return Array.from(new Set(values));
  }
}

const embeddedCollections = {
  users: new EmbeddedCollection('users'),
  trackers: new EmbeddedCollection('trackers'),
  photos: new EmbeddedCollection('photos'),
};

module.exports = {
  embeddedCollections,
};
