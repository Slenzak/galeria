import React from "react";
import 'bootstrap/dist/css/bootstrap.css';

const card = ({id,alt,imgSrc,categoryId,downloads,onDownload}) => {
    
    return(
    <div>
        <img
        src={imgSrc}
        alt={alt}
        style={{ borderRadius: '10px', margin: '5px', width: '200px', height: '100px'}}
        />
        <div>
            <h4>{downloads} downloads</h4>
            <button type="button" className="btn btn-success" onClick={()=> onDownload(id)}>
                Pobierz
            </button>
        </div>
    </div>
    )
}
export default card;