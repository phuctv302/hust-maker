import React from "react";
import {Link} from 'react-router-dom';

const NotFound = () => {
  return (
    <div>
      <h1>Sorry, page not found</h1>

      <Link to="/designs/6402b8a69c9ec231540921fd">Go to Home</Link>
    </div>
  );
};

export default NotFound;