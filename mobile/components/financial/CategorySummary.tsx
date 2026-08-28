import React from "react";

import {
    View,
    StyleSheet,
} from "react-native";

import CategoryCard from "../cards/CategoryCard";

interface Category {
    id: number;
    name: string;
    amount: string | number;
    percentage: number;
}

interface Props {
    categories: Category[];
}

export default function CategorySummary({
    categories,
}: Props) {

    return (
        <View>
            {categories.map((item) => (

                <CategoryCard
                    key={item.id}
                    title={item.name}
                    value={`${item.amount} MT`}
                />

            ))}
        </View>
    );
}