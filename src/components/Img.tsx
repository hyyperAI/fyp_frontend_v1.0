import React from 'react'
import type { JSX } from 'react/jsx-runtime'


import images_39625b68_440e_4847_bf54_c44c571b0e29_svg from '/images/39625b68-440e-4847-bf54-c44c571b0e29.svg';

const data__ = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export const Img = ({ id }) => {
    switch (String(id)) {
        case "0":
            return (
                <img src={images_39625b68_440e_4847_bf54_c44c571b0e29_svg} alt={"LeadForge"} width={"auto"} height={"32px"} className={"max-h-[32px] py-[3px]"}></img>
            );
        case "1":
            return (
                <img src={data__} draggable={"false"}></img>
            );
        default:
            return null;
    }
};

export default Img