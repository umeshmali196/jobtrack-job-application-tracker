// Converts any Axios error into one readable message.
// Handles the two shapes your backend returns:
//   { success:false, message:"..." }
//   { success:false, errors:[{ msg:"...", path:"email" }, ...] }  (express-validator)

export const getErrorMessage = (error) => {
  if (!error.response) {
    return "Cannot reach the server. Check that the backend is running on port 5000.";
  }

  const { status, data } = error.response;

  if (data?.errors?.length) {
    return data.errors.map((e) => e.msg).join(". ");
  }
  if (data?.message) return data.message;

  switch (status) {
    case 401: return "Your session has expired. Please log in again.";
    case 403: return "You are not allowed to do that.";
    case 404: return "The requested item was not found.";
    case 500: return "Server error. Please try again later.";
    default:  return "Something went wrong. Please try again.";
  }
};

// Field-level errors from express-validator -> { email: "...", password: "..." }
export const getFieldErrors = (error) => {
  const list = error.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, e) => {
    if (e.path && !acc[e.path]) acc[e.path] = e.msg;
    return acc;
  }, {});
};