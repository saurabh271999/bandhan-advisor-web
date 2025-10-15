import {clearStorage} from './asyncStorage';
import {logout} from "@/redux/slices/userSlice"

const logoutUser = async (dispatch:any) => {
    dispatch(logout());
    clearStorage();
  };
  export {logoutUser}