import React, { useState } from "react";

function ProductDescription({ description, expanded: expandedProp, onToggle }) {
    const [localExpanded, setLocalExpanded] = useState(false);
    const isControlled = typeof expandedProp === "boolean";
    const expanded = isControlled ? expandedProp : localExpanded;
    const canExpand = description.length > 100;
    const toggleExpanded = () => {
        if (isControlled) {
            onToggle();
        } else {
            setLocalExpanded((value) => !value);
        }
    };

    return (
        <div className="product-description-block">
            <p className={`product-description${expanded ? " is-expanded" : ""}`}>
                {description}
            </p>
            {canExpand && (
                <button
                    type="button"
                    className="description-toggle"
                    aria-expanded={expanded}
                    onClick={toggleExpanded}
                >
                    {expanded ? "See less" : "See more"}
                </button>
            )}
        </div>
    );
}

export default ProductDescription;
