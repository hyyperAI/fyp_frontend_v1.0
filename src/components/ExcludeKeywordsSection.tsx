import React from 'react'
import type { JSX } from 'react/jsx-runtime'

import TagInput from './TagInput.tsx'
import TagifyToggle from './TagifyToggle.tsx'
import Tags from './Tags.tsx'


// Component
function ExcludeKeywordsSection() {
    return <div id={"exclude-keywords-container"}>
    	<label className={"block text-sm font-medium mb-1 dark:text-white"}>
    		{`
     Exclude keywords:
     `}
    	</label>
    	<div className={"tagify-collapsible"} data-collapsed={"false"}>
    		<div className={"tagify-collapsible__content"}>
    			
                <Tags
                    className={"tagify tagify--outside tagify-negative-keywords w-full"}
                    dataId="1"
                />
            
    			
                <TagInput
                    name={"negative_keywords"}
                    className={"tagify--outside tagify-negative-keywords w-full"}
                    defaultValue={"[]"}
                />
            
    		</div>
    		<TagifyToggle />
    	</div>
    </div>}


export default ExcludeKeywordsSection
