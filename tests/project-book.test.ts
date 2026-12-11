import assert from 'node:assert/strict';
import test from 'node:test';
import { projects } from '../src/data/projects';
import { getBookView, BOOK_TURN_DURATION } from '../src/lib/project-book';

test('every project photo appears exactly once when paging through a desktop book', () => {
  for (const project of projects) {
    const visited: number[] = [];
    const anchors: number[] = [];
    let index = 0;
    while (true) {
      assert.ok(anchors.length <= project.images.length, 'Book navigation must end');
      anchors.push(index);
      const view = getBookView(index, project.images.length, false);
      assert.equal(view.pages.length, 2);
      assert.equal(view.end - view.start, 1);
      visited.push(...view.photos);
      if (view.next === null) break;
      index = view.next;
    }
    assert.deepEqual(
      visited,
      project.images.map((_, imageIndex) => imageIndex),
    );
    for (let i = anchors.length - 1; i >= 0; i--) {
      assert.equal(
        getBookView(anchors[i], project.images.length, false).previous,
        i ? anchors[i - 1] : null,
      );
    }
  }
});

test('mobile pages retain all original photos, stop at both ends, and survive layout changes', () => {
  for (const project of projects) {
    for (let imageIndex = 0; imageIndex < project.images.length; imageIndex++) {
      const view = getBookView(imageIndex, project.images.length, true);
      assert.deepEqual(view.photos, [imageIndex]);
      assert.equal(view.total, project.images.length);
      assert.equal(view.start, imageIndex + 1);
      assert.equal(view.next, imageIndex < project.images.length - 1 ? imageIndex + 1 : null);
      assert.equal(view.previous, imageIndex ? imageIndex - 1 : null);
      assert.ok(getBookView(imageIndex, project.images.length, false).photos.includes(imageIndex));
    }
  }
});

test('single-photo and empty books never navigate to missing images', () => {
  for (const single of [true, false]) {
    assert.equal(getBookView(0, 1, single).next, null);
    assert.equal(getBookView(0, 1, single).previous, null);
    assert.deepEqual(getBookView(0, 0, single).photos, []);
    assert.equal(getBookView(0, 0, single).next, null);
  }
  assert.ok(BOOK_TURN_DURATION >= 600 && BOOK_TURN_DURATION <= 900);
});
