
"""add company_id to enquiries

Revision ID: 56ab5e9ceb2e
Revises: 1d303c6b05c3
"""

from alembic import op
import sqlalchemy as sa


revision = "56ab5e9ceb2e"
down_revision = "1d303c6b05c3"
branch_labels = None
depends_on = None


def upgrade():
    connection = op.get_bind()

    nbmc_company_id = connection.execute(
        sa.text("SELECT id FROM companies WHERE slug = :slug"),
        {"slug": "nbmc"},
    ).scalar_one_or_none()

    if nbmc_company_id is None:
        raise RuntimeError(
            "NBMC company not found. Cannot migrate existing enquiries."
        )

    # Add the column temporarily as nullable.
    op.add_column(
        "enquiries",
        sa.Column("company_id", sa.Integer(), nullable=True),
    )

    # Assign existing enquiries to NBMC.
    connection.execute(
        sa.text("""
            UPDATE enquiries
            SET company_id = :company_id
            WHERE company_id IS NULL
        """),
        {"company_id": nbmc_company_id},
    )

    # Add foreign key and index.
    op.create_foreign_key(
        "fk_enquiries_company_id_companies",
        "enquiries",
        "companies",
        ["company_id"],
        ["id"],
        ondelete="CASCADE",
    )

    op.create_index(
        "ix_enquiries_company_id",
        "enquiries",
        ["company_id"],
        unique=False,
    )

    # Make company_id mandatory.
    op.alter_column(
        "enquiries",
        "company_id",
        existing_type=sa.Integer(),
        nullable=False,
    )


def downgrade():
    pass
