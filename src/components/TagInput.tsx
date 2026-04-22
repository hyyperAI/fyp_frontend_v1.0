import React from 'react'
import type { JSX } from 'react/jsx-runtime'



    
// Component

        function TagInput({
            name,
            className,
            defaultValue
        }: {
            name: string;
            className: string;
            defaultValue: string;
        }) {
            return (
                <input
                    type={"text"}
                    name={name}
                    className={className}
                    placeholder={"Enter keyword and press Enter"}
                    tabIndex={"-1"}
                    defaultValue={defaultValue}
                >
                </input>
            );
        }
    

export default TagInput
