import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute(props) {
    if (!props.token) {
        return <Navigate to="/login" replace />;
    }
    return <Outlet />;
}

export default ProtectedRoute;