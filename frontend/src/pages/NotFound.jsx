import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="wrap py-32">
      <h1 className="heading">Page not found</h1>
      <Link to="/" className="btn btn-primary mt-6">Go to home page</Link>
    </div>
  );
}
