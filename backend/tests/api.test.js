// Uses an in-memory MongoDB and a fake image store, never the services in .env.
const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.CREATE_POST_LIMIT = '8';
process.env.CORS_ORIGIN = 'https://site.example';
const storage = require('../src/services/storage.service');
const app = require('../src/app');
const Post = require('../src/models/post.model');

const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(20)]);
let mongo;
let server;
let base;
const uploads = [];

const create = (image, caption) => {
  const form = new FormData();
  if (caption !== undefined) form.append('caption', caption);
  if (image) form.append('image', new Blob([image], { type: 'image/png' }), 'a.png');
  return fetch(`${base}/create-post`, { method: 'POST', body: form });
};

test.before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('notes_test'));
  storage.uploadImage = async (buffer, type) => {
    if (storage.fail) throw new Error('storage is down');
    uploads.push(type);
    return { url: `https://images.example/${uploads.length}.${type}` };
  };
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

test('creates a post and lists it', async () => {
  const response = await create(png, '  Hello  ');
  assert.equal(response.status, 201);
  assert.equal((await response.json()).post.caption, 'Hello');
  const list = await (await fetch(`${base}/posts`)).json();
  assert.equal(list.posts.length, 1);
  assert.equal(list.hasMore, false);
});

test('refuses missing, fake and oversized images without uploading them', async () => {
  assert.equal((await create(null, 'No image')).status, 400);
  assert.equal((await create(png)).status, 400);
  assert.equal((await create(Buffer.from('<script>alert(1)</script>'), 'Fake')).status, 400);
  assert.equal((await create(Buffer.concat([png, Buffer.alloc(4 * 1024 * 1024)]), 'Big')).status, 413);
  assert.equal(uploads.length, 1);
});

test('a storage failure returns 500 without details and saves nothing', async () => {
  storage.fail = true;
  const response = await create(png, 'Will fail');
  storage.fail = false;
  assert.equal(response.status, 500);
  assert.equal((await response.json()).message, 'Something went wrong.');
  assert.equal(await Post.countDocuments(), 1);
});

test('pages through posts, newest first', async () => {
  await Post.insertMany(Array.from({ length: 24 }, (_, i) => ({ image: 'https://x.example/a.png', caption: `Post ${i}` })));
  const first = await (await fetch(`${base}/posts`)).json();
  const second = await (await fetch(`${base}/posts?page=2`)).json();
  assert.deepEqual([first.posts.length, first.hasMore, second.posts.length, second.hasMore], [20, true, 5, false]);
  assert.equal(first.posts[0].caption, 'Post 23');
});

test('CORS allows only the configured site', async () => {
  const response = await fetch(`${base}/posts`, { headers: { Origin: 'https://evil.example' } });
  assert.notEqual(response.headers.get('access-control-allow-origin'), 'https://evil.example');
  assert.equal((await fetch(`${base}/health`)).status, 200);
});

test('limits how many posts one address can create', async () => {
  await create(png, 'a');
  await create(png, 'b');
  assert.equal((await create(png, 'c')).status, 429);
});
