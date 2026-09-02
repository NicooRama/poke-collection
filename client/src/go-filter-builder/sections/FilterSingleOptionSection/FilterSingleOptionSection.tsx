import React, {useEffect, useState} from 'react';
import {FilterImage, FilterVariantContainer, ImageFilterCard} from '../../components/filter.layout';
import {FilterSectionTitle} from "../../components/FilterSectionTitle/FilterSectionTitle";
import {Filter} from "../../goFilter.interface";
import {NegateCard} from "../../components/NegateCard/NegateCard";
import styles from "./FilterSingleOptionSection.module.css";

export interface FilterSingleOptionSectionProps {
    title: string;
    filter: Filter;
    onChange: (selected: { options: Filter[] | string[], value: string, connector: string }) => void;
    image: string;
    isBlankImage?: boolean;
    "data-testid"?: string;
}

export const FilterSingleOptionSection = ({
                                              title,
                                              filter,
                                              onChange,
                                              image,
                                              isBlankImage,
                                              ...props
                                          }: FilterSingleOptionSectionProps) => {
    const [selected, setSelected] = useState<any>({options: [], value: '', connector: ',', negated: false});
    const active = selected.options.length > 0;

    useEffect(() => {
        onChange(selected);
    }, [selected]);

    const getActivateStatus = () => {
        return {
            ...selected,
            options: [filter] as Filter[],
        }
    }

    const getDeactivateStatus = () => {
        return {
            options: [] as Filter[],
            value: '',
            connector: ',',
            negated: false,
        }
    }

    const onClick = () => {
        const updatedSelected = !active ?  getActivateStatus(): getDeactivateStatus();
        setSelected(updatedSelected);
    }

    const onNegateClick = () => {
        const updatedNegated = !selected.negated
        if(updatedNegated) {
            setSelected({
                ...getActivateStatus(),
                negated: updatedNegated
            });
            return;
        }

        setSelected({
            ...selected,
            negated: updatedNegated
        });
    }

    return (<FilterVariantContainer {...props}>
        <FilterSectionTitle title={title} options={[]}/>
        <div className={styles.content}>
            <ImageFilterCard
                className={styles.imageFilterCard}
                onClick={onClick}
                active={active}
                data-blank-image={isBlankImage || undefined}
            >
                <FilterImage src={image} alt={filter.name}/>
            </ImageFilterCard>
            <NegateCard active={selected.negated} onClick={onNegateClick} />
        </div>
    </FilterVariantContainer>)
};
