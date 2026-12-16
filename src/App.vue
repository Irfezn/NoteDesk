<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { api } from './api.js';

const notes = ref([]);
const title = ref('');
const content = ref('');
const editingId = ref(null);
const titleInput = ref(null);
const loading = ref(true);
const busy = ref(false);
const error = ref('');
const notice = ref('');

async function loadNotes() {
  loading.value = true;
  error.value = '';
  try { notes.value = await api(); }
  catch (e) { error.value = e.message; }
  finally { loading.value = false; }
}

function reset() {
  editingId.value = null;
  title.value = '';
  content.value = '';
}
async function edit(note) {
  error.value = '';
  notice.value = '';
  editingId.value = note.id;
  title.value = note.title;
  content.value = note.content;
  await nextTick();
  titleInput.value?.focus();
}
async function save() {
  const data = { title: title.value.trim(), content: content.value.trim() };
  error.value = '';
  notice.value = '';
  if (!data.title || !data.content) {
    error.value = 'Enter both a title and note content.';
    return;
  }
  busy.value = true;
  try {
    const id = editingId.value;
    const saved = await api(id ? `/${id}` : '', id ? 'PUT' : 'POST', data);
    notes.value = [saved, ...notes.value.filter(n => n.id !== saved.id)];
    reset();
    notice.value = id ? 'Note updated.' : 'Note added.';
  } catch (e) { error.value = e.message; }
  finally { busy.value = false; }
}
async function remove(note) {
  if (!window.confirm(`Delete “${note.title}”? This cannot be undone.`)) return;
  busy.value = true;
  error.value = '';
  notice.value = '';
  try {
    await api(`/${note.id}`, 'DELETE');
    notes.value = notes.value.filter(n => n.id !== note.id);
    if (editingId.value === note.id) reset();
    notice.value = 'Note deleted.';
  } catch (e) { error.value = e.message; }
  finally { busy.value = false; }
}
const formatDate = new Intl.DateTimeFormat(undefined, {dateStyle:'medium', timeStyle:'short'});
onMounted(loadNotes);
</script>

<template>
  <header class="top"><div class="wrap brand"><span class="logo" aria-hidden="true">N</span> NoteDesk</div></header>
  <main class="wrap">
    <section class="intro">
      <p class="eyebrow">YOUR WORKSPACE</p>
      <h1>Notes</h1>
      <p>Create, organise and update your text notes in one place.</p>
    </section>
    <div class="workspace">
      <section class="panel editor" aria-labelledby="editor-title">
        <h2 id="editor-title">{{ editingId ? 'Edit note' : 'New note' }}</h2>
        <form @submit.prevent="save">
          <label for="title">Title</label>
          <input id="title" ref="titleInput" v-model="title" required maxlength="120" placeholder="e.g. Project ideas" :disabled="busy" />
          <label for="content">Content</label>
          <textarea id="content" v-model="content" required maxlength="5000" rows="7" placeholder="Write your note…" :disabled="busy"></textarea>
          <div class="actions">
            <button type="submit" class="primary" :disabled="busy || loading">{{ editingId ? 'Save changes' : 'Add note' }}</button>
            <button v-if="editingId" type="button" class="secondary" :disabled="busy" @click="reset">Cancel</button>
          </div>
        </form>
        <p v-if="error" class="message error" role="alert">{{ error }}</p>
        <p v-if="notice" class="message" role="status">{{ notice }}</p>
      </section>
      <section class="list" aria-labelledby="list-title">
        <div class="heading"><h2 id="list-title">All notes</h2><span class="count">{{ notes.length }}</span></div>
        <p v-if="loading" role="status" class="panel empty">Loading notes…</p>
        <div v-else-if="!notes.length" class="panel empty">
          <p>{{ error ? 'No notes are displayed.' : 'No notes yet. Add your first note to get started.' }}</p>
          <button v-if="error" type="button" class="secondary" @click="loadNotes">Reload notes</button>
        </div>
        <ul v-else class="cards">
          <li v-for="note in notes" :key="note.id" class="panel card">
            <h3>{{ note.title }}</h3>
            <p class="note-text">{{ note.content }}</p>
            <div class="card-footer">
              <time :datetime="note.updated_at">{{ formatDate.format(new Date(note.updated_at)) }}</time>
              <div class="actions">
                <button type="button" class="secondary" :disabled="busy" @click="edit(note)">Edit</button>
                <button type="button" class="danger" :disabled="busy" @click="remove(note)">Delete</button>
              </div>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
