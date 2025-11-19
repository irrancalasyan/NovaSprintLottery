import HomeFHE from './pages/HomeFHE';
import MyTickets from './pages/MyTickets';
import Docs from './pages/Docs';

export default function App() {
  // Basic routing logic
  const path = window.location.pathname;

  let Component;
  switch (path) {
    case '/':
      Component = HomeFHE;
      break;
    case '/my-tickets':
      Component = MyTickets;
      break;
    case '/docs':
      Component = Docs;
      break;
    default:
      Component = HomeFHE;
  }

  return <Component />;
}
