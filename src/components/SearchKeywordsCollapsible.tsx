import React from 'react'
import type { JSX } from 'react/jsx-runtime'

import TagInput from './TagInput.tsx'
import TagifyToggle from './TagifyToggle.tsx'
import Tags from './Tags.tsx'


// Component
function SearchKeywordsCollapsible() {
    return <div className={"tagify-collapsible"} data-collapsed={"false"}>
    	<div className={"tagify-collapsible__content"}>
    		
                <Tags
                    className={"tagify tagify--outside tagify-keywords w-full"}
                    dataId="0"
                />
            
    		
                <TagInput
                    name={"search_keywords"}
                    className={"tagify--outside tagify-keywords w-full"}
                    defaultValue={"[]"}
                />
            
    	</div>
    	<TagifyToggle />
    </div>}


export default SearchKeywordsCollapsible
