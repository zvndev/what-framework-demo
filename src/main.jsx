import { computed, effect, mount } from 'what-framework';
import { Router, Link, defineRoutes, route } from 'what-framework/router';
import { Home } from './pages/Home.jsx';
import { Reactivity } from './pages/Reactivity.jsx';
import { TodoApp } from './pages/TodoApp.jsx';
import { DataFetching } from './pages/DataFetching.jsx';
import { Animations } from './pages/Animations.jsx';
import { Forms } from './pages/Forms.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Theme } from './pages/Theme.jsx';

const pages = {
  '/': { component: Home },
  '/reactivity': { component: Reactivity, title: 'Reactivity' },
  '/todos': { component: TodoApp, title: 'Todo App' },
  '/data': { component: DataFetching, title: 'Data Fetching' },
  '/animations': { component: Animations, title: 'Animations' },
  '/forms': { component: Forms, title: 'Forms' },
  '/dashboard': { component: Dashboard, title: 'Dashboard' },
  '/theme': { component: Theme, title: 'Theme Switcher' },
};
const routes = defineRoutes(pages);

function NavLink({ href, class: className, children, currentPath }) {
  return (
    <Link href={href} class={className} aria-current={currentPath() === href ? 'page' : undefined}>
      {children}
    </Link>
  );
}

function Nav({ currentPath }) {
  return (
    <nav class="nav">
      <div class="nav-brand">
        <NavLink href="/" class="brand" currentPath={currentPath}>What Framework</NavLink>
        <span class="badge">Demo</span>
      </div>
      <div class="nav-links">
        <NavLink href="/reactivity" currentPath={currentPath}>Reactivity</NavLink>
        <NavLink href="/todos" currentPath={currentPath}>Todos</NavLink>
        <NavLink href="/data" currentPath={currentPath}>Data</NavLink>
        <NavLink href="/animations" currentPath={currentPath}>Animations</NavLink>
        <NavLink href="/forms" currentPath={currentPath}>Forms</NavLink>
        <NavLink href="/dashboard" currentPath={currentPath}>Dashboard</NavLink>
        <NavLink href="/theme" currentPath={currentPath}>Theme</NavLink>
      </div>
    </nav>
  );
}

function App() {
  const currentPath = computed(() => route.path.replace(/\/+$/, '') || '/');
  let previousPath = currentPath();
  let main;

  effect(() => {
    const path = currentPath();
    const title = pages[path]?.title;
    document.title = title ? `${title} | What Framework Demo` : 'What Framework Demo';

    if (path !== previousPath) {
      previousPath = path;
      requestAnimationFrame(() => {
        // Keep focus on a persistent nav link. Recover it if the old page removed its trigger.
        if (path === currentPath() && document.activeElement === document.body) {
          main?.focus({ preventScroll: true });
        }
      });
    }
  });

  return (
    <div class="app">
      <Nav currentPath={currentPath} />
      <main class="content" tabindex="-1" ref={(element) => { main = element; }}>
        <Router routes={routes} />
      </main>
    </div>
  );
}

mount(<App />, '#app');
