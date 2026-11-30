import Button from "./Button";
import Avatar from "./Avatar";
import { Link } from "react-router";

function Navbar({ onSignUpClick, user }) {
  return (
    <>
      <div className="border border-b-gray-800 flex items-center gap-2.5 justify-between p-5">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" width="30" height="30" alt="" />
          <div>
            <span className="font-semibold text-2xl text-white">Fare</span>
            <span className="text-2xl font-semibold text-buttonHoverBg">
              track
            </span>
          </div>
        </div>
        {user ? (
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-gray-400 font-inter hover:text-buttonBg"
            >
              Search flights
            </Link>
            <Link to="/dashboard">
              <Avatar name={user.name} size="sm" />
            </Link>
          </div>
        ) : (
          <Button text="Sign up" variant="secondary" onClick={onSignUpClick} />
        )}
      </div>
    </>
  );
}

export default Navbar;
