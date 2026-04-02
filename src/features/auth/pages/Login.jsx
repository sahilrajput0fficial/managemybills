import React from 'react';
import { AuthUI } from '../../../components/ui/auth-fuse';

const Login = () => {
    return (
        <AuthUI 
            signInContent={{
                image: {
                    src: "https://i.ibb.co/XrkdGrrv/original-ccdd6d6195fff2386a31b684b7abdd2e-removebg-preview.png",
                    alt: "GST Biller Illustration"
                }
            }}
        />
    );
};

export default Login;



