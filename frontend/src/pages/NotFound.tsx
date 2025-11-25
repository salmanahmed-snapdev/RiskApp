import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
      <h1 className="text-4xl font-bold mb-4">404 - Not Found</h1>
      <p className="text-lg mb-8">The page you are looking for does not exist.</p>
      <Link to="/dashboard" className="px-4 py-2 bg-blue-600 rounded-md hover:bg-blue-700">
        Go to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;