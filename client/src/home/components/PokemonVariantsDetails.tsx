import {Text} from "@consus/react-ui";
import {useState} from "react";
import {Status, Variant} from "../../groups/group.interface";
import {StatusText} from "./StatusText";
import {StatusTagList} from "../../core/components/StatusFilter/StatusTagList";
import {VariantImageFullModal} from "./VariantImageFullModal";
import status from "../../shared/styles/status.module.css";
import styles from "./PokemonVariantsDetails.module.css";

interface Props {
    variants: Variant[];
    onStatusChange?: (variant: Variant, status: Status) => void;
}

export const PokemonVariantsDetails = ({variants, onStatusChange}: Props) => {
    const [viewedImage, setViewedImage] = useState<{ src: string; title: string } | undefined>(undefined);

    const visibleVariants = (variants || []).filter((variant) => variant.images && variant.images.some((image) => !!image));

    if (visibleVariants.length === 0) return null;

    return (<div className={styles.container}>
        <Text className={styles.sectionLabel} size={'xxs'} color={'fade'}>Variantes</Text>
        {
            visibleVariants.map((variant) => (
                <div className={styles.variantRow} key={variant.variantId}>
                    <div className={styles.variantHeader}>
                        <Text size={'sm'} weight={'semiBold'}>
                            {variant.name}{variant.code ? ` (${variant.code})` : ''}
                        </Text>
                        {!onStatusChange && <StatusText status={variant.status}/>}
                    </div>
                    {
                        onStatusChange &&
                        <StatusTagList selected={variant.status}
                                       size={'xs'}
                                       onChange={(status: any) => onStatusChange(variant, status.value)}/>
                    }
                    <div className={styles.images}>
                        {
                            variant.images
                                .filter((image) => !!image)
                                .map((image, imageIndex) => (
                                    <img key={imageIndex}
                                         className={`${status.status} ${styles.variantImage}`}
                                         data-status={variant.status}
                                         src={image}
                                         alt={`${variant.name} ${imageIndex + 1}`}
                                         onClick={() => setViewedImage({
                                             src: image,
                                             title: `${variant.name}${variant.code ? ` (${variant.code})` : ''}`,
                                         })}/>
                                ))
                        }
                    </div>
                </div>
            ))
        }
        <VariantImageFullModal image={viewedImage?.src}
                               title={viewedImage?.title}
                               isOpen={!!viewedImage}
                               onClose={() => setViewedImage(undefined)}/>
    </div>)
};
